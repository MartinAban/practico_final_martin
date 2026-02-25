import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { initDb } from './auth/db';
import * as dotenv from 'dotenv';
dotenv.config();

async function bootstrap() {
  await initDb(); //base de datos
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: ['http://localhost:5173', 'http://localhost:4200'],
    credentials: true,
});
  await app.listen(process.env.PORT ?? 3000);
  
}
bootstrap();
