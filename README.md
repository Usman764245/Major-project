# Major-project

## Deploy on Vercel

Import this GitHub repository into a Vercel Hobby project. Vercel detects the
Express app in `index.js`. Set the following environment variables in Vercel's
project settings; do not commit them:

- `BD_ATLAS_URL`
- `SECRET`
- `CLOUD_NAME`
- `CLOUD_API_KEY`
- `CLOUD_API_SECRET`
- `MAP_TOKEN`

Vercel runs Express as a serverless function. Listing image uploads use
Cloudinary there because the function filesystem is not persistent. Local
development continues to store uploaded images in `uploads/` when Cloudinary
credentials are not configured.