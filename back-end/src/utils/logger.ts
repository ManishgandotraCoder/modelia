import { createLogger, format, transports } from 'winston';

const { combine, timestamp, errors, json, colorize, printf } = format;

const isProd = process.env['NODE_ENV'] === 'production';

const consoleFormat = printf(({ level, message, timestamp, stack, ...meta }) => {
    const base = `${timestamp as string} ${level}: ${message as string}`;
    const rest = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return stack ? `${base}\n${stack as string}${rest}` : `${base}${rest}`;
});

export const logger = createLogger({
    level: process.env['LOG_LEVEL'] || (isProd ? 'info' : 'debug'),
    format: combine(timestamp(), errors({ stack: true }), json()),
    transports: [
        new transports.Console({
            format: combine(colorize(), timestamp(), errors({ stack: true }), consoleFormat),
        }),
    ],
});


