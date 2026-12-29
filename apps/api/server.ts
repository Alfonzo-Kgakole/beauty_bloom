import "./config/env.js"
import express from "express"
import { API_FEATURE, API_VERSION } from "./config/feature.js"
import { errorHandler, notFoundHandler } from "./middleware/errorMiddleware.js"

const app = express()

// middleare
app.use(express.json({limit: "2mb"}))
app.use(express.urlencoded({limit: "2mb", extended: true}))

app.get("/api/health", (_req: express.Request, res: express.Response) => {
    res.status(200).json({
        ok: false,
        status: "healthy",
        version: API_VERSION,
        features: API_FEATURE,
        uptime: Math.round(process.uptime()),
        environment: process.env.NODE_ENV,
        timestamp: new Date().toISOString()
    })
})

//unknown API routes answer JSON, never Express's HTML "Connot GET"
app.use("/api", notFoundHandler)

//error handler
app.use(errorHandler)

//start the server
const PORT = process.env.PORT || 8000
app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT} (build ${API_VERSION})`)
})

export default app