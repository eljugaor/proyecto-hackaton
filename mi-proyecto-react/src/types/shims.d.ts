// Shim declarations for modules without types in this demo project

declare module 'react-router-dom'
declare module 'bcrypt'
declare module 'jsonwebtoken'
declare module 'body-parser'
declare module 'cors'
declare module 'express'

// allow process env in TS until @types/node is installed
declare const process: any
