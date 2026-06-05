# syntax=docker/dockerfile:1

# ---- Build stage: compile the Spring Boot app with Maven + JDK 21 ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Cache dependencies first (only re-runs when pom.xml changes)
COPY pom.xml .
RUN mvn -B dependency:go-offline

# Build the jar
COPY src ./src
RUN mvn -B -DskipTests clean package

# ---- Runtime stage: slim JRE 21 ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/nexora-backend-0.0.1-SNAPSHOT.jar app.jar

# Railway injects PORT; the app reads SERVER_PORT (set SERVER_PORT=${{PORT}} in Railway).
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
