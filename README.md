# Major-project

## Deploy on Render

This repository includes a Render Blueprint in `render.yaml`. Push the project
to GitHub, then in Render select **New > Blueprint** and connect this
repository. When prompted, provide the following environment variables in
Render's dashboard; do not commit them:

- `BD_ATLAS_URL`
- `SECRET`
- `CLOUD_NAME`
- `CLOUD_API_KEY`
- `CLOUD_API_SECRET`
- `MAP_TOKEN`

The web service listens on Render's `PORT` and waits for MongoDB to connect
before starting. The `/listings` route is used for the deployment health check.