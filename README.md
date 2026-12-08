# BelievInTech Tools

Image compressor, image converter, image editor, PDF toolkit, video compressor, passport photo and signature maker, background remover, QR code generator, GST invoice maker, single and bulk certificate maker, marriage biodata maker, invitation card maker, ID card print layout and calculators (GST, EMI, SIP, age, percentage, discount, units) and fitness calculators (BMI, ideal weight, body fat, waist to height, BMR, daily calories, macros, water, calories burned, heart rate, one rep max, running pace) (MERN).

Files are processed in the browser. The server only stores contact messages and an anonymous per-tool counter.

## Run locally

Needs Node 22+ and MongoDB.

    npm install
    npm run dev:server    # API on http://localhost:5000
    npm run dev:client    # website on http://localhost:5173

## Production

    npm run build
    npm start             # one server for the website and the API

Copy `server/.env.example` to `server/.env` to set `PORT` and `MONGODB_URI`.

Contact messages are saved in the `messages` collection of the database.

## Deploy on Render

1. Create a free MongoDB Atlas cluster and copy its connection string. Put the database name `believintech-tools` before the `?`.
2. In Atlas, under Network Access, allow the addresses Render connects from.
3. In Render choose New > Blueprint and pick this repository. `render.yaml` holds the settings.
4. Paste the connection string as `MONGODB_URI` when Render asks. Never commit it.

## Test

    npm test

## Licences

Background removal uses the MODNet model (Apache-2.0), stored in `client/public/models/modnet.onnx` and downloaded from https://huggingface.co/Xenova/modnet.

The video engine (`@ffmpeg/core`) is GPL licensed. Review its terms before using this commercially.
