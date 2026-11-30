# --- Étape 1 : Build avec Maven et JDK ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Télécharger les dépendances d'abord pour exploiter le cache Docker
COPY pom.xml .
RUN mvn dependency:go-offline -B

# Copier le code source et compiler le JAR
COPY src ./src
RUN mvn clean package -DskipTests -B

# --- Étape 2 : Runtime léger avec JRE ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Utilisateur non-root pour la sécurité
RUN addgroup -S spring && adduser -S spring -G spring
USER spring:spring

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]