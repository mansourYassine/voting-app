import express from 'express';
import {type Request, type Response} from 'express';

const app = express();

app.get('/', (req: Request, res: Response) => {
    console.log('hello world!');
    res.status(200).json({message: "hello browser!"});
})

export default app;