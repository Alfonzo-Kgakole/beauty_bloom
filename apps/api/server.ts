import "./config/env.js"
import express from "express"

const app = express()

const PORT = process.env.PORT || 8000

app.get("/api/health", (_req: express.Request, res:express.Response) => {
    res.json({ok: true})
})

app.listen(PORT, () => {
    console.log(`server is running in ${process.env.NODE_ENV} mode on port ${PORT}`)
})


export default app