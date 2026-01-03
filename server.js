import express from 'express'
import cors from 'cors'
import sql from 'mssql'
import jwt from 'jsonwebtoken'

const app = express()

// 核心：配置跨域，允许Electron请求（解决跨域问题）
app.use(cors({
  origin: '*', // 允许所有来源（开发环境专用）
  methods: ['GET', 'POST'], // 只允许需要的请求方法
  allowedHeaders: ['Content-Type', 'Authorization'] // 允许的请求头（包含 Authorization）
}))

app.use(express.json())

// 数据库配置
const dbConfig = {
  user: 'sa',
  password: 'wintaiwoo2016',
  server: '172.16.8.203',
  database: 'XJL_151022',
  options: {
    trustServerCertificate: true,
    encrypt: false,
    enableArithAbort: true
  },
  pool: { max: 10, min: 0 }
}

// 简单示例的用户存储（开发环境演示用）
const users = [
  { username: 'admin', password: 'XJL@xxgcb2023.' }
]

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_please_change'

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization']
  const token = authHeader && authHeader.split(' ')[1]
  if (!token) return res.status(401).json({ message: '未提供 token' })

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: '无效或已过期的 token' })
    req.user = user
    next()
  })
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {}
  if (!username || !password) return res.status(400).json({ message: '用户名或密码不能为空' })

  const user = users.find(u => u.username === username && u.password === password)
  if (!user) return res.status(401).json({ message: '用户名或密码错误' })

  const payload = { username: user.username }
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '2h' })
  res.json({ token })
})

app.post('/api/updateStatus', authenticateToken, async (req, res) => {
  const { OrgID, DocNo, DocLineNo, NewStatus } = req.body || {}
  
  if (OrgID === undefined || DocNo === undefined || DocLineNo === undefined || NewStatus === undefined) {
    return res.status(400).json({ message: '缺少参数' })
  }

  try {
    const pool = await sql.connect(dbConfig)
    const request = pool.request()
    
    // 参数处理
    request.input('OrgID', sql.NVarChar(50), String(OrgID))
    request.input('DocNo', sql.NVarChar(256), String(DocNo))
    
    if (/^\d+$/.test(String(DocLineNo))) {
      const docLineInt = parseInt(DocLineNo, 10)
      request.input('DocLineNo', sql.Int, docLineInt)
    } else {
      request.input('DocLineNo', sql.NVarChar(50), String(DocLineNo))
    }

    const newStatusInt = parseInt(NewStatus, 10)
    if (Number.isNaN(newStatusInt)) {
      return res.status(400).json({ message: 'NewStatus 必须为数字编码（0-6）' })
    }
    request.input('NewStatus', sql.Int, newStatusInt)

    const updateSql = `
      UPDATE moline
      SET moline.[Status] = @NewStatus
      FROM PrintPlugin_MOProcessLine AS moline
      LEFT JOIN PrintPlugin_MO AS mo ON moline.[MO] = mo.[ID]
      LEFT JOIN [Base_Organization] AS org ON mo.[Org] = org.[ID]
      WHERE org.[ID] = @OrgID AND mo.[DocNo] = @DocNo AND moline.[DocLineNo] = @DocLineNo
    `

    const result = await request.query(updateSql)
    
    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ 
        message: '未找到匹配的记录', 
        rowsAffected: result.rowsAffected[0]
      })
    }
    
    res.json({ 
      message: '更新完成', 
      rowsAffected: result.rowsAffected[0]
    })
  } catch (err) {
    console.error('数据库操作失败:', err.message)
    res.status(500).json({ 
      message: '数据库操作失败',
      error: err.message
    })
  }
})

const port = process.env.PORT || 3001
app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 后端服务器运行在 http://172.16.8.65:${port}`) // 改回你的服务器IP
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ 端口 ${port} 被占用，请尝试其他端口`)
    console.error('例如: set PORT=3002 && node server.js')
  } else {
    console.error('服务器启动失败:', err.message)
  }
})