import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        configure(proxy) {
          proxy.on('error', (err, _req, res) => {
            if (res && typeof res.writeHead === 'function' && !res.headersSent) {
              res.writeHead(502, { 'Content-Type': 'application/json; charset=utf-8' })
              res.end(
                JSON.stringify({
                  error:
                    '无法连接后端 http://localhost:8080 。请先在项目根目录启动 Spring Boot（mvn spring-boot:run，端口 8080）。' +
                    ' 原始错误: ' +
                    err.message
                })
              )
            }
          })
        }
      }
    }
  }
})
