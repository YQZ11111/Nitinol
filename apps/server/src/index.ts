import { connect } from './db'
import { startServer } from './app'

const db = connect()
startServer(db)
