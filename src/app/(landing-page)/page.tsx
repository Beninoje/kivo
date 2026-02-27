
import Background from "@/components/global/background";
import Capibilities from "@/components/marketing/capibilities";
import Cta from "@/components/marketing/cta";
import Difference from "@/components/marketing/difference";
import Hero from "@/components/marketing/hero";
import Integrations from "@/components/marketing/integrations";
import Membership from "@/components/marketing/membership";
import Socials from "@/components/marketing/socials";
import WallOfLove from "@/components/marketing/wall-of-love";
import Workflow from "@/components/marketing/workflow";


const HomePage = () => {
    return (
        <div className="w-full min-h-dvh pt-18">
            <Background />
            <Hero />
            {/* <Socials /> */}
            <Difference />
            <Workflow />
            {/* <Capibilities /> */}
            {/* <Integrations /> */}
            {/* <Membership /> */}
            {/* <WallOfLove /> */}
            <Cta />
        </div>
    )
};

export default HomePage