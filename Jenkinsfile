// Jenkins가 이 파일을 읽고 위에서부터 차례로 실행한다.
// Chapter 02에서 손으로 친 명령(git clone → docker compose build → up -d → 브라우저 확인)과 같은 순서다.
pipeline {
    agent any

    options {
        skipDefaultCheckout()       // 코드 받기는 아래 Checkout 단계에서 직접 한다
        disableConcurrentBuilds()   // 배포가 겹치지 않게 한 번에 하나씩만 실행
    }

    triggers {
        pollSCM('H/2 * * * *')      // 2분마다 GitHub에 새 커밋이 있는지 확인
        githubPush()   // GitHub에 푸시가 있을 때도 트리거
        pollSCM('H/2 * * * *')      // 2분마다 GitHub에 새 커밋이 있는지 확인
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm        // Job에 연결한 GitHub 저장소에서 코드 받기
            }
        }

        stage('Prepare .env') {
            steps {
                // Jenkins Credentials에 Secret file로 올려 둔 .env를 작업 폴더로 복사
                withCredentials([file(credentialsId: 'soldesk-env', variable: 'ENV_FILE')]) {
                    sh 'cp "$ENV_FILE" .env'
                }
            }
        }

        stage('Build & Test') {
            steps {
                // 세 서비스의 이미지를 빌드한다. backend는 빌드 중에 테스트가 돌고, 실패하면 여기서 멈춘다
                sh 'docker compose build'
            }
        }

        stage('Deploy') {
            steps {
                // 바뀐 이미지로 컨테이너를 교체한다. DB 데이터(mysql_data 볼륨)는 그대로 남는다
                sh 'docker compose up -d'
            }
        }

        stage('Health Check') {
            steps {
                // backend가 다 뜰 때까지 5초 간격으로 최대 12번(약 1분) 확인
                retry(12) {
                    sleep(time: 5, unit: 'SECONDS')
                    sh 'curl -fsS http://host.docker.internal:3000/api/health'
                }
            }
        }
    }

    post {
        success {
            echo '배포 성공! http://localhost:3000 에서 확인하세요'
        }
        failure {
            echo '배포 실패: 빨간색 단계의 로그를 확인하세요. 실행 중인 사이트는 이전 버전 그대로입니다'
        }
        always {
            sh 'rm -f .env'         // 비밀값이 든 .env는 작업 폴더에 남기지 않는다
        }
    }
}
