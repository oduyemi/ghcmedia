import { redirect } from "next/navigation";
import { getCurrentUser } from "@/utils/auth";
import { TopCards } from "../../components/dashboard/TopCards";
import ProfileWelcome from "../../components/dashboard/ProfileWelcome";
import { demoChecklistCompliance, demoOperators, demoOperatorPerformance } from "@/lib/data/demo-camera-report";
import CameraOperations from "@/app/components/dashboard/analyticss/CameraOperations";
import OperatorPerformance from "@/app/components/dashboard/analyticss/OperatorPerformance";
import ChecklistCompliance from "@/app/components/dashboard/analyticss/ChecklistCompliance";


const Dashboard = async (request: Request) => {
  const user = await getCurrentUser(request);
  if (!user) {
    redirect("/login?callbackUrl=/portal");
  }

  if (user.role !== "admin" && user.role !== "member") {
    redirect("/portal");
  }

  return (
    <>
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12">
          <ProfileWelcome />
        </div>

        <div className="col-span-12">
          <TopCards role={user.role} />
        </div>

        <div className="lg:col-span-8 col-span-12">
          <CameraOperations />
        </div>

        <div className="lg:col-span-4 col-span-12">
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12">
              <ChecklistCompliance />
            </div>

            <div className="col-span-12">
              <OperatorPerformance
                role={user.role}
                currentUserId={String(user._id)}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
