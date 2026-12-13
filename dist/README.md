# SARAB
Serve dist/ at the site root. The default preview animates four stills. For the continuous tour use a 10-second source matched to the chapter timings. Run from the project directory:

    mkdir -p dist/frames
    cd dist
    ffmpeg -i flythrough.mp4 -vf "fps=30,scale=1920:-1" -c:v libwebp -quality 80 frames/%04d.webp

Keep the MP4 outside published files after conversion. Verify 0001.webp through 0300.webp. For UHD use scale=3840:-1. Set useFrames to true in app.js and redeploy. Adjust anchors to match final footage. Only nearby images stay decoded. Actual frame rate depends on device and delivery. To enable private viewing requests, set the dialog’s data-viewing-email in index.html to the verified sales inbox. The form opens a draft in the visitor’s email app.
