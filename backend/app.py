# backend/app.py 
from trayendo_modelo import model as modelo
from fastapi import FastAPI, File, UploadFile, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from tensorflow import keras
import numpy as np
from PIL import Image
import io
import tensorflow as tf
import os
import uuid
from datetime import datetime
from fastapi.responses import JSONResponse
from fastapi import Request

# Supabase y controladores
from config.conexion import (
    get_supabase,
    get_supabase_admin,
    verificar_conexion,
    verificar_storage
)
from controladores import authController, personaController, analisisController


# APP
app = FastAPI(title="API de Detección de Neumonía")


# CORS
def get_origins():
    env = os.getenv("NODE_ENV", "development")
    if env == "production":
        return [
            "https://neumonitor2.vercel.app",
            "https://neumonitor2.onrender.com",
        ]
    return [
        "http://localhost:4200",
        "http://localhost:3000",
        "http://127.0.0.1:4200",
        "http://127.0.0.1:3001",
    ]

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"],
)
@app.middleware("http")
async def middleware_global(request: Request, call_next):
    print(f"\n{'='*50}")
    print(f"Solicitud: {request.method} {request.url.path}")

    # ❌ NO interceptar OPTIONS aquí.
    # CORSMiddleware (registrado con add_middleware) se ejecuta DESPUÉS
    # de este middleware y es quien debe responder los preflight.
    # Si hacemos return aquí, cortamos la cadena y no se añaden los headers CORS.

    try:
        auth_header = request.headers.get("Authorization")
        request.state.persona = None

        if auth_header and auth_header.startswith("Bearer "):
            token = auth_header.split(" ")[1]
            supabase = get_supabase()
            response_db = (
                supabase.table("persona")
                .select("*")
                .eq("id", token)
                .single()
                .execute()
            )
            if response_db.data:
                request.state.persona = response_db.data
                print(f"Usuario autenticado: {response_db.data.get('email')}")
            else:
                print("Token inválido")
        else:
            print("No hay token en la solicitud")
    except Exception as e:
        print(f"Error en middleware: {e}")

    # Dejar pasar SIEMPRE (incluido OPTIONS) para que CORSMiddleware actúe
    response = await call_next(request)
    return response
# ROUTERS
app.include_router(authController.router)
app.include_router(personaController.router)
app.include_router(analisisController.router)


# ENDPOINTS PÚBLICOS
@app.get("/")
async def raiz():
    return {
        "mensaje": "API de Detección de Neumonía",
        "version": "1.1.0",
        "estado": "operativo" if modelo else "modelo no cargado",
        "nuevas_funcionalidades": {
            "registro_mejorado": True,
            "evaluacion_vulnerabilidad": True,
            "analisis_con_impacto_social": True
        }
    }

@app.get("/salud")
async def verificar_salud():
    return {
        "estado": "saludable",
        "modelo_cargado": modelo is not None,
        "supabase_conectado": await verificar_conexion(),
        "storage_disponible": await verificar_storage(),
    }


# ENDPOINT: VULNERABILIDAD (Solo información del perfil de salud)
@app.get("/vulnerabilidad/{persona_id}")
async def obtener_vulnerabilidad(persona_id: str):
    """
    Obtiene SOLO la información de vulnerabilidad del perfil de salud.
    NO incluye diagnósticos de radiografías.
    """
    try:
        supabase = get_supabase()
        response = (
            supabase.table("perfil_salud")
            .select("*")
            .eq("persona_id", persona_id)
            .execute()
        )

        if not response.data:
            raise HTTPException(status_code=404, detail="Perfil no encontrado")

        perfil = response.data[0]

        return {
            "success": True,
            "data": {
                "nivel_vulnerabilidad": perfil.get("nivel_vulnerabilidad"),
                "prioridad_atencion": perfil.get("prioridad_atencion"),
                "explicacion": perfil.get("explicacion_vulnerabilidad"),
                "perfil_completo": perfil,
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# PREDICCIÓN IA - SEPARACIÓN CLARA DE DIAGNÓSTICO Y VULNERABILIDAD
@app.post("/predecir")
async def predecir_neumonia_publico(
    imagen: UploadFile = File(...)
):
    """
    Endpoint PÚBLICO:
    - Realiza SOLO el diagnóstico de la radiografía
    - No requiere autenticación
    - No guarda datos
    """
    if modelo is None:
        raise HTTPException(status_code=500, detail="Modelo no disponible")

    if imagen.content_type not in ["image/jpeg", "image/png", "image/jpg"]:
        raise HTTPException(status_code=400, detail="Formato no soportado")

    try:
        contenido = await imagen.read()

        img = Image.open(io.BytesIO(contenido)).convert("RGB").resize((224, 224))
        arr = keras.preprocessing.image.img_to_array(img)
        arr = np.expand_dims(arr, axis=0)

        pred = modelo.predict(arr, verbose=0)[0]
        prob = tf.nn.softmax(pred).numpy()

        clases = ["NORMAL", "PNEUMONIA"]
        idx = int(np.argmax(prob))

        return {
            "diagnostico": clases[idx],
            "confianza": round(float(prob[idx] * 100), 2),
            "probabilidades": {
                "normal": float(prob[0]),
                "neumonia": float(prob[1]),
            },
            "autenticado": False,
            "explicacion": "Análisis estándar del modelo de IA"
        }

    except Exception as e:
        print(f"Error en predicción pública: {str(e)}")
        raise HTTPException(status_code=500, detail="Error al procesar la imagen")
@app.post("/analisis/subir")
async def subir_analisis_autenticado(
    imagen: UploadFile = File(...),
    request: Request = None
):
    """
    Endpoint PRIVADO:
    - Requiere autenticación
    - Diagnóstico IA
    - Obtiene vulnerabilidad del perfil
    - Guarda imagen y análisis
    """

    if not hasattr(request.state, "persona") or not request.state.persona:
        raise HTTPException(status_code=401, detail="No autenticado")

    if modelo is None:
        raise HTTPException(status_code=500, detail="Modelo no disponible")

    if imagen.content_type not in ["image/jpeg", "image/png", "image/jpg"]:
        raise HTTPException(status_code=400, detail="Formato no soportado")

    try:
        supabase = get_supabase_admin()
        persona_id = request.state.persona["id"]

        contenido = await imagen.read()

        # 🔹 DIAGNÓSTICO IA
        img = Image.open(io.BytesIO(contenido)).convert("RGB").resize((224, 224))
        arr = keras.preprocessing.image.img_to_array(img)
        arr = np.expand_dims(arr, axis=0)

        pred = modelo.predict(arr, verbose=0)[0]
        prob = tf.nn.softmax(pred).numpy()

        clases = ["NORMAL", "PNEUMONIA"]
        idx = int(np.argmax(prob))

        diagnostico = clases[idx]
        confianza = round(float(prob[idx] * 100), 2)

        # 🔹 SUBIR IMAGEN
        nombre_archivo = f"{persona_id}/{uuid.uuid4()}.jpg"
        supabase.storage.from_("radiografias").upload(
            nombre_archivo,
            contenido,
            {"content-type": imagen.content_type},
        )

        url = supabase.storage.from_("radiografias").get_public_url(nombre_archivo)

        # 🔹 VULNERABILIDAD (SEPARADA)
        from controladores.analisisController import (
            obtener_informacion_vulnerabilidad,
            generar_explicacion_analisis
        )

        vulnerabilidad_info = await obtener_informacion_vulnerabilidad(
            persona_id, supabase
        )

        explicacion_info = generar_explicacion_analisis(
            diagnostico,
            confianza,
            vulnerabilidad_info
        )

        # 🔹 GUARDAR ANÁLISIS
        analisis_data = {
            "id": str(uuid.uuid4()),
            "persona_id": persona_id,
            "imagen_url": url,
            "diagnostico": diagnostico,
            "confianza": confianza,
            "probabilidades": {
                "normal": float(prob[0]),
                "neumonia": float(prob[1]),
            },
            "fecha": datetime.now().isoformat(),
            "nivel_vulnerabilidad_paciente": vulnerabilidad_info["nivel_vulnerabilidad"],
            "prioridad_atencion_sugerida": vulnerabilidad_info["prioridad_atencion"],
            "explicacion_vulnerabilidad": vulnerabilidad_info["explicacion"],
            "detalles_analisis": explicacion_info["explicacion_detallada"]
        }

        supabase.table("analisis_radiografias").insert(analisis_data).execute()

        # 🔹 RESPUESTA FINAL
        return {
            "diagnostico": diagnostico,
            "confianza": confianza,
            "probabilidades": analisis_data["probabilidades"],
            "autenticado": True,
            "mensaje": "Análisis guardado en historial",
            "explicacion": explicacion_info["mensaje_corto"],
            "vulnerabilidad": {
                "nivel": vulnerabilidad_info["nivel_vulnerabilidad"],
                "prioridad": vulnerabilidad_info["prioridad_atencion"],
                "explicacion": vulnerabilidad_info["explicacion"]
            },
            "data": {
                "detalles_analisis": explicacion_info["explicacion_detallada"]
            }
        }

    except Exception as e:
        print(f"Error en análisis autenticado: {str(e)}")
        raise HTTPException(status_code=500, detail="Error al guardar el análisis")


# MAIN
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=False)