# Clear Air Window

Smog-aware practice planner for campus cricket captains in winter. Built for WeMakeDevs x AWS Winter Hacks.

Enter up to 5 grounds and it tells you, for each one, the cleanest 2-hour practice window between 6 AM and 9 PM in the next 24 hours, the worst hour to avoid, and the current AQI. One tap sends the plan to your team on WhatsApp.

**Live app:** https://main.dmydlipp0fl3.amplifyapp.com

**API (Lambda Function URL, ap-south-1):** https://mbtqxz3uze6jkv6arncntzvd640ropfp.lambda-url.ap-south-1.on.aws/

## Stack

React, TypeScript, Vite, Tailwind CSS, AWS Amplify Hosting, AWS Lambda (Python 3.12).

## Features

- Up to 5 grounds (name, lat, lon), presets for Delhi and SRM Kattankulathur, "Add my location"
- Hourly US AQI and PM2.5 from the Open-Meteo Air Quality API (Asia/Kolkata time)
- Per ground: cleanest 2-hour window (6 AM – 9 PM), worst hour, current AQI
- Verdict: AQI ≤ 100 **Go**, ≤ 150 **Light drills only**, > 150 **Move indoors**
- Best ground overall is highlighted
- Shows fetch time and data source (modelled forecast, not a ground station)
- "Send to team on WhatsApp" with a prefilled message

## Architecture

```
Browser ──> AWS Amplify Hosting (React build from web/dist)
   │
   └──fetch──> AWS Lambda Function URL (lambda_function.py, Python 3.12)
                   │
                   └──> Open-Meteo Air Quality API (hourly us_aqi, pm2_5)
```

The frontend is a React + TypeScript app built with Vite (`web/`); the original single-file version is kept in `legacy/index.html`. The Lambda fetches each ground's forecast in parallel, picks the windows, and returns JSON. No database, no API keys.

## API

`GET <function-url>?g=Name,lat,lon;Name2,lat2,lon2`

```
curl "<function-url>?g=Test,28.6379,77.2432"
```

## Setup

### Backend (AWS Lambda)

```bash
# role
aws iam create-role --role-name clear-air-window-role \
  --assume-role-policy-document '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
aws iam attach-role-policy --role-name clear-air-window-role \
  --policy-arn arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole

# function
zip function.zip lambda_function.py
aws lambda create-function --function-name clear-air-window --region ap-south-1 \
  --runtime python3.12 --handler lambda_function.lambda_handler \
  --role arn:aws:iam::<ACCOUNT_ID>:role/clear-air-window-role \
  --timeout 30 --memory-size 256 --zip-file fileb://function.zip

# public Function URL (CORS headers are sent by the code)
aws lambda create-function-url-config --function-name clear-air-window --auth-type NONE --region ap-south-1
aws lambda add-permission --function-name clear-air-window --statement-id url-public \
  --action lambda:InvokeFunctionUrl --principal "*" --function-url-auth-type NONE --region ap-south-1
aws lambda add-permission --function-name clear-air-window --statement-id invoke-public \
  --action lambda:InvokeFunction --principal "*" --region ap-south-1
```

### Frontend (React, in `web/`)

```bash
cd web && npm i && npm run dev
```

Copy `web/.env.example` to `web/.env` and set `VITE_API_URL` to your Function URL.

To deploy: `npm run build`, zip the contents of `web/dist`, and upload it with Amplify manual deployment (`aws amplify create-deployment`, upload the zip to the returned URL, `aws amplify start-deployment`).

### Run the backend locally

```bash
python -c "import lambda_function as L; print(L.lambda_handler({'queryStringParameters':{'g':'Test,28.6379,77.2432'}}, None))"
```

## Data note

AQI values are Open-Meteo's modelled forecast (CAMS), not readings from a monitoring station. Treat them as guidance.
