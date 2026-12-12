
import os
import base64
import logging
from datetime import datetime
from zoneinfo import ZoneInfo

import requests


logger = logging.getLogger(__name__)


def get_mpesa_base_url():
    """
    Return the Safaricom Daraja API base URL.
    """

    environment = os.getenv(
        "MPESA_ENVIRONMENT", "sandbox"
    ).lower()

    if environment == "production":
        return "https://api.safaricom.co.ke"

    return "https://sandbox.safaricom.co.ke"


def get_mpesa_credentials():
    """
    Retrieve Daraja credentials from environment variables.
    """

    consumer_key = os.getenv("MPESA_CONSUMER_KEY")
    consumer_secret = os.getenv("MPESA_CONSUMER_SECRET")
    passkey = os.getenv("MPESA_PASSKEY")
    shortcode = os.getenv("MPESA_SHORTCODE")
    party_b = os.getenv("MPESA_PARTY_B")
    callback_url = os.getenv("MPESA_CALLBACK_URL")

    required = {
        "MPESA_CONSUMER_KEY": consumer_key,
        "MPESA_CONSUMER_SECRET": consumer_secret,
        "MPESA_PASSKEY": passkey,
        "MPESA_SHORTCODE": shortcode,
        "MPESA_PARTY_B": party_b,
        "MPESA_CALLBACK_URL": callback_url,
    }

    missing = [
        name for name, value in required.items()
        if not value
    ]

    if missing:
        raise ValueError(
            "Missing Daraja configuration: "
            + ", ".join(missing)
        )

    return {
        "consumer_key": consumer_key,
        "consumer_secret": consumer_secret,
        "passkey": passkey,
        "shortcode": shortcode,
        "party_b": party_b,
        "callback_url": callback_url,
    }


def get_access_token():
    """
    Generate an OAuth access token from Safaricom.
    """

    credentials = get_mpesa_credentials()

    url = (
        f"{get_mpesa_base_url()}"
        "/oauth/v1/generate"
    )

    response = requests.get(
        url,
        params={
            "grant_type": "client_credentials"
        },
        auth=(
            credentials["consumer_key"],
            credentials["consumer_secret"],
        ),
        timeout=30,
    )

    response.raise_for_status()

    data = response.json()

    token = data.get("access_token")

    if not token:
        raise ValueError(
            "Safaricom did not return an access token."
        )

    return token


def normalize_phone(phone_number):
    """
    Convert Kenyan phone numbers to 254XXXXXXXXX format.
    """

    phone = str(phone_number).strip()

    phone = (
        phone.replace(" ", "")
        .replace("-", "")
        .replace("+", "")
    )

    if phone.startswith("0") and len(phone) == 10:
        phone = "254" + phone[1:]

    elif phone.startswith("7") and len(phone) == 9:
        phone = "254" + phone

    elif phone.startswith("1") and len(phone) == 9:
        phone = "254" + phone

    if (
        not phone.isdigit()
        or not phone.startswith("254")
        or len(phone) != 12
    ):
        raise ValueError(
            "Invalid Kenyan phone number. "
            "Use format 2547XXXXXXXX."
        )

    return phone


def generate_timestamp():
    return datetime.now(
        ZoneInfo("Africa/Nairobi")
    ).strftime("%Y%m%d%H%M%S")


def generate_password(shortcode, passkey, timestamp):
    """
    Generate the Base64 STK Push password.
    """

    password_string = (
        f"{shortcode}{passkey}{timestamp}"
    )

    return base64.b64encode(
        password_string.encode("utf-8")
    ).decode("utf-8")


def initiate_stk_push(
    phone_number,
    amount,
    account_reference,
    transaction_description="Contraktor service payment",
):
    """
    Initiate an M-Pesa STK Push request.
    """

    credentials = get_mpesa_credentials()

    phone_number = normalize_phone(phone_number)

    amount = int(amount)

    if amount <= 0:
        raise ValueError(
            "Payment amount must be greater than zero."
        )

    shortcode = credentials["shortcode"]
    timestamp = generate_timestamp()

    password = generate_password(
        shortcode,
        credentials["passkey"],
        timestamp,
    )

    access_token = get_access_token()

    url = (
        f"{get_mpesa_base_url()}"
        "/mpesa/stkpush/v1/processrequest"
    )

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "TransactionType": os.getenv(
            "MPESA_TRANSACTION_TYPE",
            "CustomerPayBillOnline",
        ),
        "Amount": amount,
        "PartyA": phone_number,
        "PartyB": credentials["party_b"],
        "PhoneNumber": phone_number,
        "CallBackURL": credentials["callback_url"],
        "AccountReference": account_reference,
        "TransactionDesc": transaction_description[:13],
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30,
    )

    response.raise_for_status()

    result = response.json()

    logger.info(
        "Daraja STK Push response received for reference %s",
        account_reference,
    )

    return result


def query_stk_push(checkout_request_id):
    """
    Query Safaricom for the status of an STK Push transaction.
    """

    if not checkout_request_id:
        raise ValueError(
            "Checkout request ID is required."
        )

    credentials = get_mpesa_credentials()

    shortcode = credentials["shortcode"]
    timestamp = generate_timestamp()

    password = generate_password(
        shortcode,
        credentials["passkey"],
        timestamp,
    )

    access_token = get_access_token()

    url = (
        f"{get_mpesa_base_url()}"
        "/mpesa/stkpushquery/v1/query"
    )

    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json",
    }

    payload = {
        "BusinessShortCode": shortcode,
        "Password": password,
        "Timestamp": timestamp,
        "CheckoutRequestID": checkout_request_id,
    }

    response = requests.post(
        url,
        json=payload,
        headers=headers,
        timeout=30,
    )

    response.raise_for_status()

    result = response.json()

    logger.info(
        "STK Push query completed for checkout request %s",
        checkout_request_id,
    )

    return result
