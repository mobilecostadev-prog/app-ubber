-- Add soft delete (deleted_at) and snake_case column names to all tables

-- User table
ALTER TABLE "User" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "User" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "User" RENAME COLUMN "updatedAt" TO "updated_at";

-- Account table
ALTER TABLE "Account" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "Account" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "Account" RENAME COLUMN "updatedAt" TO "updated_at";
ALTER TABLE "Account" RENAME COLUMN "userId" TO "user_id";
ALTER TABLE "Account" RENAME COLUMN "providerAccountId" TO "provider_account_id";
ALTER TABLE "Account" RENAME COLUMN "accessToken" TO "access_token";
ALTER TABLE "Account" RENAME COLUMN "refreshToken" TO "refresh_token";
ALTER TABLE "Account" RENAME COLUMN "expiresAt" TO "expires_at";

-- DriverProfile table
ALTER TABLE "DriverProfile" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "DriverProfile" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "DriverProfile" RENAME COLUMN "updatedAt" TO "updated_at";
ALTER TABLE "DriverProfile" RENAME COLUMN "userId" TO "user_id";
ALTER TABLE "DriverProfile" RENAME COLUMN "isOnline" TO "is_online";
ALTER TABLE "DriverProfile" RENAME COLUMN "vehicleId" TO "vehicle_id";

-- Vehicle table
ALTER TABLE "Vehicle" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "Vehicle" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "Vehicle" RENAME COLUMN "updatedAt" TO "updated_at";
ALTER TABLE "Vehicle" RENAME COLUMN "driverId" TO "driver_id";

-- Ride table
ALTER TABLE "Ride" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "Ride" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "Ride" RENAME COLUMN "updatedAt" TO "updated_at";
ALTER TABLE "Ride" RENAME COLUMN "passengerId" TO "passenger_id";
ALTER TABLE "Ride" RENAME COLUMN "driverId" TO "driver_id";
ALTER TABLE "Ride" RENAME COLUMN "originLat" TO "origin_lat";
ALTER TABLE "Ride" RENAME COLUMN "originLng" TO "origin_lng";
ALTER TABLE "Ride" RENAME COLUMN "destLat" TO "dest_lat";
ALTER TABLE "Ride" RENAME COLUMN "destLng" TO "dest_lng";
ALTER TABLE "Ride" RENAME COLUMN "distanceKm" TO "distance_km";

-- Review table
ALTER TABLE "Review" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "Review" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "Review" RENAME COLUMN "rideId" TO "ride_id";
ALTER TABLE "Review" RENAME COLUMN "userId" TO "user_id";

-- Payment table
ALTER TABLE "Payment" ADD COLUMN "deleted_at" TIMESTAMP(3);
ALTER TABLE "Payment" RENAME COLUMN "createdAt" TO "created_at";
ALTER TABLE "Payment" RENAME COLUMN "rideId" TO "ride_id";
ALTER TABLE "Payment" RENAME COLUMN "userId" TO "user_id";
