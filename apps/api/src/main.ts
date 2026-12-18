import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { LoggerService } from './observability/logger.service';
import { MetricsService } from './observability/metrics.service';
import { TelemetryInterceptor } from './observability/telemetry.interceptor';

async function bootstrap() {
  const loggerService = new LoggerService();
  const metricsService = new MetricsService();

  const app = await NestFactory.create(AppModule, {
    logger: false,
  });

  app.use((req: any, res: any, next: any) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'");
    next();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );

  app.useGlobalInterceptors(new TelemetryInterceptor(metricsService, loggerService));

  app.setGlobalPrefix('api');

  const config = new DocumentBuilder()
    .setTitle('Command Center API')
    .setDescription('API da plataforma Command Center')
    .setVersion('0.1.0')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  Logger.log('Command Center API escutando na porta ' + port);
}

bootstrap().catch((err) => {
  Logger.error(err);
  process.exit(1);
});
