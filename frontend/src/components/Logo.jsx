
import { Zap } from "lucide-react";

function Logo() {
    return (
        <div className="questcrew-logo">
            <div className="questcrew-logo-icon">
                <Zap size={25} strokeWidth={3} />
            </div>
            <span>QuestCrew</span>
        </div>
    );
}

export default Logo;
