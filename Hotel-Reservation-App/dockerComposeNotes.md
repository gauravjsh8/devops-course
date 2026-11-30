# Hotel Reservation App

## Run with Docker Compose

Copy `.env.example` to `.env` and replace `JWT_SECRET` with a random value of
at least 32 characters. Then build and start the frontend, backend, and
MongoDB:

```sh
docker compose up --build
```

Open [http://localhost:8080](http://localhost:8080). The frontend image serves
the React application. Nginx forwards `/api` and `/uploads` requests to the
backend over Compose's private network. MongoDB data and uploaded room photos
persist in named volumes.

Use `docker compose up --build -d` to run in the background, and
`docker compose logs -f` to view logs.

Public registration creates customer accounts. To create or update an
administrator account for room management, run this once with local
credentials:

```sh
docker compose exec \
  -e STAFF_NAME="Hotel Administrator" \
  -e STAFF_EMAIL="admin@compose.com" \
  -e STAFF_PASSWORD="admin1000" \
  -e STAFF_ROLE=administrator \
  backend node dist/createStaffUser.js
```

Create or update a receptionist account the same way, changing the role:

```sh
docker compose exec \
  -e STAFF_NAME="Hotel Receptionist" \
  -e STAFF_EMAIL="receptionist@compose.com" \
  -e STAFF_PASSWORD="receptionist1000" \
  -e STAFF_ROLE=receptionist \
  backend node dist/createStaffUser.js
```

## Access persistent data

The named volumes are mounted inside the services at `/data/db` in MongoDB
and `/app/uploads` in the backend. Run these from the directory containing
`compose.yaml`:

```sh
docker compose exec mongo ls /data/db
docker compose exec backend ls /app/uploads
```

Use MongoDB tools to inspect database records; do not edit files under
`/data/db` directly:

```sh
docker compose exec mongo mongosh "mongodb://localhost:27017/hotel-reservation?replicaSet=rs0"
```

To copy uploaded images from the backend container to a local backup folder:

```sh
docker compose cp backend:/app/uploads ./uploads-backup
```

Stop and remove containers with `docker compose down`; named volumes are
preserved. Use `docker compose down -v` to also delete the database and
uploaded photos.

For source hot reload, run `npm run dev` in `frontend/` and `backend/` as
described in their package scripts. The frontend `.env` should point
`VITE_API_URL` at `http://localhost:3000/api`.
