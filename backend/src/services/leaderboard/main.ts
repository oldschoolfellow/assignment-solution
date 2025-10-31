import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  app.useGlobalPipes(new ValidationPipe({ transform: true }));
  const port = parseInt(process.env.PORT ?? '3004', 10);
  await app.listen(port);
  console.log(`Leaderboard service on http://localhost:${port}/graphql`);
}
bootstrap();
