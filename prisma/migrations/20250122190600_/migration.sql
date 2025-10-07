-- AlterTable
CREATE SEQUENCE user_authorid_seq;
ALTER TABLE "User" ALTER COLUMN "authorId" SET DEFAULT nextval('user_authorid_seq');
ALTER SEQUENCE user_authorid_seq OWNED BY "User"."authorId";
