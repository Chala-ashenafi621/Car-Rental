import { z } from 'zod';
import { todayIso } from '../utils/formatters';

export const EMAIL_REGEX = /^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, 'Email is required')
    .max(150, 'Must not exceed 150 characters')
    .regex(EMAIL_REGEX, 'Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(1, 'Full name is required')
      .max(120, 'Must not exceed 120 characters'),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, 'Email is required')
      .max(150, 'Must not exceed 150 characters')
      .regex(EMAIL_REGEX, 'Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Must be at least 8 characters')
      .max(72, 'Must not exceed 72 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    phone: z
      .string()
      .trim()
      .min(1, 'Phone number is required')
      .max(25, 'Must not exceed 25 characters'),
    driverLicenseNumber: z
      .string()
      .trim()
      .min(1, 'Driver licence number is required')
      .max(50, 'Must not exceed 50 characters'),
    licenseExpiryDate: z
      .string()
      .min(1, 'Driving licence expiration date is required')
      .refine(
        (val) => val >= todayIso(),
        'Your driving licence has expired and cannot be used to register.'
      ),
    address: z
      .string()
      .trim()
      .min(1, 'Address is required')
      .max(255, 'Must not exceed 255 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
  .refine(
    (data) => {
      const [firstName = '', fatherName = ''] = data.fullName.split(/\s+/);
      return firstName.length <= 60 && fatherName.length <= 60;
    },
    {
      path: ['fullName'],
      message: 'Name parts must not exceed 60 characters',
    }
  );
