# backend/trayendo_modelo.py
import os
import gdown
import tensorflow as tf
from dotenv import load_dotenv

# CARGAR VARIABLES DE ENTORNO
load_dotenv()

# RUTA SEGURA (MISMA CARPETA backend/)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_NAME = "modelo_neumonia_MobileNet.keras"
MODEL_PATH = os.path.join(BASE_DIR, MODEL_NAME)

# GOOGLE DRIVE DESDE .env
GOOGLE_DRIVE_URL = os.getenv("GOOGLE_DRIVE_URL")

if not GOOGLE_DRIVE_URL:
    raise ValueError(" GOOGLE_DRIVE_URL no está definida en el archivo .env")

# DESCARGA AUTOMÁTICA
if not os.path.exists(MODEL_PATH) or os.path.getsize(MODEL_PATH) < 1_000_000:
    print("📥 Modelo no encontrado o incompleto. Descargando...")
    gdown.download(
        GOOGLE_DRIVE_URL,
        MODEL_PATH,
        quiet=False,
        fuzzy=True
    )
    print(" Modelo descargado correctamente")
else:
    print(" Modelo ya existe y es válido")

# CARGA DEL MODELO
print(" Cargando modelo...")
model = tf.keras.models.load_model(MODEL_PATH)
print(" Modelo listo")
