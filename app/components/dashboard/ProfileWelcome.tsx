"use client";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";

const ProfileWelcome = () => {
  const { user, loading } = useAuth();

  const oruko = user
    ? `${user.fname}`.trim()
    : "Member";
    

  const profileImage = user?.image || "/images/profile/user-1.jpg";

  if (loading) {
    return (
      <div className="relative flex items-center justify-between rounded-lg bg-lightsecondary p-6 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="h-[50px] w-[50px] rounded-full bg-gray-200" />
          <div className="flex flex-col gap-2">
            <div className="h-4 w-40 rounded bg-gray-200" />
            <div className="h-3 w-28 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex items-center justify-between overflow-hidden rounded-lg bg-lightsecondary p-6">
      <div className="flex items-center gap-3">
        <div className="relative h-[50px] w-[50px] shrink-0">
          <Image
            src={profileImage}
            alt={`${oruko}'s profile`}
            fill
            sizes="50px"
            className="rounded-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-0.5">
          <h5 className="card-title">
            Welcome back, {oruko}
          </h5>

          <p className="text-muted-foreground">
            Check your reports
          </p>
        </div>
      </div>

      <div className="absolute bottom-0 right-8 hidden sm:block">
        <Image
          src="/images/dashboard/customer-support-img.png"
          alt="Customer support illustration"
          width={145}
          height={95}
        />
      </div>
    </div>
  );
};

export default ProfileWelcome;
