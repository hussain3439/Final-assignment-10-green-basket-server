import type { NextFunction, Request, Response } from "express"
import { ObjectId } from "mongodb"
import { db } from "../config/db.ts"

const sessionsCollection = db.collection("session")
const usersCollection = db.collection("user")

// verifyToken
export const verifyToken = async (req: Request, res: Response, next: NextFunction) => {
  // ১: authorization header আছে কিনা
  const authHeader = req.headers.authorization
  if (!authHeader) {
    res.status(401).send({ message: "Unauthorized" })
    return
  }

  // ২: token আছে কিনা
  const token = authHeader.split(" ")[1]
  if (!token) {
    res.status(401).send({ message: "Unauthorized" })
    return
  }

  // ৩: token দিয়ে session খোঁজো (মেয়াদ শেষ হয়নি এমন)
  const session = await sessionsCollection.findOne({
    token,
    expiresAt: { $gt: new Date() },
  })
  if (!session) {
    res.status(401).send({ message: "Unauthorized" })
    return
  }

  // ৪: session-এর userId দিয়ে user খোঁজো
  const user = await usersCollection.findOne({ _id: new ObjectId(session.userId) })
  if (!user) {
    res.status(401).send({ message: "Unauthorized" })
    return
  }
  // admin account active or deactive korar jonno!
  if (user.status === "inactive") {
  res.status(401).send({
    message: "Your account is inactive",
    code: "ACCOUNT_INACTIVE",
  });
  return;
}
// এখন: _id-কে text বানিয়ে id নামে যোগ করলাম
    res.locals.user = { ...user, id: user._id.toString() }
  next()
}

// verifyAdmin
export const verifyAdmin = (req: Request, res: Response, next: NextFunction) => {
  if (res.locals.user.role !== "admin") {
    res.status(403).send({ message: "Forbidden" })
    return
  }
  next()
}


export const verifyCustomer = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.locals.user.role !== "customer") {
    res.status(403).send({ message: "Forbidden" })
    return
  }

  next()
}

export const verifyManager = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.locals.user.role !== "manager") {
    res.status(403).send({ message: "Forbidden" })
    return
  }

  next()
}