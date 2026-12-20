from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from twilio.rest import Client
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"]
)

TWILIO_SID = os.getenv("TWILIO_ACCOUNT_SID")
TWILIO_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
TWILIO_NUMBER = os.getenv("TWILIO_PHONE_NUMBER")

class SOSData(BaseModel):
    contacts: list
    lat: float
    lng: float
    email: str

@app.get("/")
def root():
    return {"message": "Women Safety Backend Running!"}

@app.post("/send-sos")
def send_sos(data: SOSData):
    client = Client(TWILIO_SID, TWILIO_TOKEN)
    maps_link = "https://maps.google.com/?q=" + str(data.lat) + "," + str(data.lng)
    message_body = "EMERGENCY ALERT! " + data.email + " may be in danger. Live location: " + maps_link

    results = []
    for contact in data.contacts:
        if contact.get("phone") and len(contact["phone"]) > 8:
            try:
                msg = client.messages.create(
                    body=message_body,
                    from_=TWILIO_NUMBER,
                    to=contact["phone"]
                )
                results.append({"phone": contact["phone"], "status": "sent", "sid": msg.sid})
            except Exception as e:
                results.append({"phone": contact["phone"], "status": "failed", "error": str(e)})

    return {"status": "SOS processed", "results": results}


@app.post("/send-police-sms")
def send_police_sms(data: dict):
    client = Client(TWILIO_SID, TWILIO_TOKEN)
    lat = data.get("lat", "unknown")
    lng = data.get("lng", "unknown")
    maps_link = "https://maps.google.com/?q=" + str(lat) + "," + str(lng)
    message_body = (
        "POLICE EMERGENCY ALERT! "
        "A woman is in danger and needs immediate help. "
        "Please go to this location urgently: " + maps_link +
        " | Coordinates: " + str(lat) + ", " + str(lng) +
        " | Time: " + data.get("time", "unknown")
    )
    try:
        msg = client.messages.create(
            body=message_body,
            from_=TWILIO_NUMBER,
            to="+919481082544"
        )
        return {"status": "SMS sent", "sid": msg.sid}
    except Exception as e:
        return {"status": "failed", "error": str(e)}   