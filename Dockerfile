# Site completo da AERB em uma única imagem:
# 1) compila o front-end React, 2) coloca dentro do Spring Boot, 3) roda o .jar

# ---------- 1. Front-end ----------
FROM node:20-alpine AS front
WORKDIR /front
COPY frontend/package.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build

# ---------- 2. Back-end ----------
FROM maven:3.9-eclipse-temurin-21 AS back
WORKDIR /back
COPY backend/pom.xml .
RUN mvn -q -B dependency:go-offline
COPY backend/src ./src
COPY --from=front /front/dist ./src/main/resources/static
RUN mvn -q -B -DskipTests package

# ---------- 3. Imagem final ----------
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=back /back/target/aerb-site.jar app.jar
ENV JAVA_OPTS="-Xmx384m"
EXPOSE 8080
CMD ["sh", "-c", "java $JAVA_OPTS -jar app.jar"]
