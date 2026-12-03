FROM jenkins/jenkins:lts

USER root

# Docker CLI (Jenkins uses the host's Docker engine through the socket)
RUN apt-get update && apt-get install -y docker.io curl && apt-get clean

# Docker Compose v2 plugin (works on Windows/Intel and Mac/ARM)
RUN mkdir -p /usr/libexec/docker/cli-plugins && \
    curl -SL "https://github.com/docker/compose/releases/latest/download/docker-compose-linux-$(uname -m)" \
    -o /usr/libexec/docker/cli-plugins/docker-compose && \
    chmod +x /usr/libexec/docker/cli-plugins/docker-compose

# Node.js 22 for building and testing the React and Express apps
RUN curl -fsSL https://deb.nodesource.com/setup_22.x | bash - && \
    apt-get install -y nodejs && apt-get clean

USER jenkins