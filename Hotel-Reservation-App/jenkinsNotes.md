# Jenkins CI/CD for the Hotel Reservation App

Jenkins runs in a Docker container. It reads the code from GitHub and runs the
pipeline in `Hotel-Reservation-App/Jenkinsfile`:

1. Checkout – get the code from GitHub
2. Check Tools – Node.js, npm, Git, Docker, Docker Compose
3. Backend – `npm ci`, `npm test`, `npm run build`
4. Frontend – `npm ci`, `npm run lint`, tests, `npm run build`
5. Build Docker images – `hotel-backend` and `hotel-frontend`
6. Push to Docker Hub – tags `<build number>` and `latest`
7. Deploy with Docker Compose – app runs at http://localhost:8081

## 1. Build and start Jenkins

Run in the `Hotel-Reservation-App` folder. Docker Desktop must be running.

```bash
docker build -t hotel-jenkins:latest ./jenkins
docker run -d --name jenkins -p 9000:8080 -p 50000:50000 -v jenkins_home:/var/jenkins_home -v /var/run/docker.sock:/var/run/docker.sock hotel-jenkins:latest
docker exec -u root jenkins chmod 666 /var/run/docker.sock
```

The first image build downloads a lot and can take a long time.
The image works on Windows/Intel and Mac (Apple Silicon).

Check the tools:

```bash
docker exec jenkins node --version
docker exec jenkins docker ps
docker exec jenkins docker compose version
```

## 2. First setup in the browser

1. Get the admin password:
   ```bash
   docker exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword
   ```
2. Open http://localhost:9000, paste the password.
3. Choose **Install suggested plugins** (takes about 10 minutes).
4. Create your admin user.

## 3. Add credentials

Manage Jenkins → Credentials → System → Global credentials → Add Credentials

| Kind | ID | Value |
|---|---|---|
| Username with password | `github-creds` | GitHub username + personal access token (scope: `repo`) |
| Username with password | `docker-hub-creds` | Docker Hub username + access token (Read & Write) |
| Secret text | `hotel-jwt-secret` | any long random text |

The IDs must be exactly the same, because the Jenkinsfile uses them.
Never put real tokens in the code or in screenshots.

## 4. Create the pipeline job

1. New Item → name `hotel-reservation-pipeline` → **Pipeline** → OK
2. Triggers: **Poll SCM**, schedule `H/5 * * * *`
3. Pipeline:
   - Definition: **Pipeline script from SCM**
   - SCM: **Git**
   - Repository URL: `https://github.com/gauravjsh8/devops-course.git`
   - Credentials: `github-creds`
   - Branch Specifier: `*/dev`
   - Script Path: `Hotel-Reservation-App/Jenkinsfile`
4. Save → **Build Now**

After this, Jenkins checks GitHub every 5 minutes and builds automatically
when there is a new commit on `dev`.

## 5. Docker Hub account

No change in the code is needed. The pipeline takes the Docker Hub username
from your own `docker-hub-creds` credential and pushes the images to
`<your-username>/hotel-backend` and `<your-username>/hotel-frontend`.

## Good to know

- After a restart of Jenkins or the computer, run again:
  ```bash
  docker start jenkins
  docker exec -u root jenkins chmod 666 /var/run/docker.sock
  ```
- The app deployed by Jenkins runs on port **8081** (project `hotel-jenkins`),
  so it does not clash with a normal `docker compose up` on port 8080.
- The Jenkins database (MongoDB) starts empty. Create an admin user:
  ```bash
  docker compose -p hotel-jenkins exec -e STAFF_NAME="Hotel Administrator" -e STAFF_EMAIL="admin@example.com" -e STAFF_PASSWORD="change-me" -e STAFF_ROLE=administrator backend node dist/createStaffUser.js
  ```
- GitHub webhooks do not work, because GitHub cannot reach `localhost`.
  That is why we use Poll SCM.