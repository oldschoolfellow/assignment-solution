import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { seed } from './seed';

async function bootstrap() {
  if (process.env.SKIP_SEED !== 'true') {
    try {
      await seed();
      console.log('[Seed] Database seed completed');
    } catch (err) {
      console.error('[Seed] Database seed failed', err);
    }
  } else {
    console.log('[Seed] Skipped (SKIP_SEED=true)');
  }

  const app = await NestFactory.create(AppModule, { cors: true });
  const port = parseInt(process.env.PORT ?? '3000', 10);
  await app.listen(port);
  console.log(`Gateway on http://localhost:${port}/graphql`);
}
bootstrap();
