# BelievInTech Tools

Image compressor, image converter, image editor, PDF toolkit, video compressor, passport photo and signature maker, background remover and QR code generator (MERN).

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

## Test

    npm test

## Licences

Background removal uses the MODNet model (Apache-2.0), stored in `client/public/models/modnet.onnx` and downloaded from https://huggingface.co/Xenova/modnet.

The video engine (`@ffmpeg/core`) is GPL licensed. Review its terms before using this commercially.
