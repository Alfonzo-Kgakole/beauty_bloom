import express from "express"

const app = express()

const PORT = process.env.PORT || 8000

app.get("/api/health", (_req: express.Request, res:express.Response) => {
    res.json({ok: true})
})

app.listen(PORT, () => {
    console.log(`server is running on PORT ${PORT}`)
})


export default app