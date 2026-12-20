import { validateEnv } from './env.validation.js';

describe('validateEnv', () => {
  it('should parse valid environment variables with defaults', () => {
    const result = validateEnv({
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/movie_reservation',
    });

    expect(result).toEqual({
      NODE_ENV: 'development',
      PORT: 3000,
      DATABASE_URL:
        'postgresql://postgres:postgres@localhost:5432/movie_reservation',
    });
  });

  it('should coerce PORT string to number', () => {
    const result = validateEnv({
      NODE_ENV: 'production',
      PORT: '4000',
      DATABASE_URL: 'postgres://user:pass@localhost:5432/db',
    });

    expect(result.PORT).toBe(4000);
    expect(result.NODE_ENV).toBe('production');
  });

  it('should throw when DATABASE_URL is missing', () => {
    expect(() => validateEnv({})).toThrow('Invalid environment configuration');
  });

  it('should throw when DATABASE_URL is not a PostgreSQL URL', () => {
    expect(() =>
      validateEnv({ DATABASE_URL: 'mysql://user:pass@localhost:3306/db' }),
    ).toThrow('DATABASE_URL must be a valid PostgreSQL connection string');
  });

  it('should throw when DATABASE_URL is missing a host', () => {
    expect(() => validateEnv({ DATABASE_URL: 'postgresql://' })).toThrow(
      'DATABASE_URL must be a valid PostgreSQL connection string',
    );
  });

  it('should throw when PORT is out of range or NODE_ENV is invalid', () => {
    expect(() =>
      validateEnv({
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
        PORT: '70000',
      }),
    ).toThrow('Invalid environment configuration');

    expect(() =>
      validateEnv({
        DATABASE_URL: 'postgresql://user:pass@localhost:5432/db',
        NODE_ENV: 'staging',
      }),
    ).toThrow('Invalid environment configuration');
  });
});
