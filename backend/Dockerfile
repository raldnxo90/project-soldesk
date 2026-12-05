# ---------- 1단계: 빌드 (JDK 17 + Gradle) ----------
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app

# 의존성 목록 먼저 복사 → 코드만 바뀌면 의존성 다운로드 단계는 캐시 재사용
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
# Windows에서 받은 파일이면 줄바꿈(CRLF)과 실행 권한 문제를 미리 정리
RUN sed -i 's/\r$//' gradlew && chmod +x gradlew \
    && ./gradlew dependencies --no-daemon > /dev/null

COPY src src
# build = 테스트 + jar 생성. 테스트가 실패하면 이미지가 만들어지지 않는다
RUN ./gradlew build --no-daemon

# ---------- 2단계: 실행 (JRE만) ----------
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/build/libs/app.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
