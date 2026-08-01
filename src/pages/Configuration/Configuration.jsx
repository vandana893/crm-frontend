import React, { useState } from 'react';
import { toast, Toaster } from 'react-hot-toast';
import {
  Building2, Briefcase, FileText, MessageSquare, Activity,
  Globe, Upload, UserCheck, Users, Download, RefreshCw,
  LayoutGrid, User, UsersRound, ShieldCheck, BarChart3,
  ChevronRight
} from 'lucide-react';
import CustomDropdown from '../../components/CustomDropdown';

// Sub-page imports — all inside Configuration folder
import CompanyDetails  from './CompanyDetails';
import BrokerList      from './BrokerList';
import TemplateList    from './TemplateList';
import LeadResponse    from './LeadResponse';
import LeadStatus      from './LeadStatus';
import LeadSource      from './LeadSource';
import DepartmentList  from './DepartmentList';
import ProfileList     from './ProfileList';
import EmployeeList    from './EmployeeList';
import TeamList        from './TeamList';
import LeadUpload      from './LeadUpload';
import LeadAllot       from './LeadAllot';
import DealerAllot     from './DealerAllot';
import FetchLimit      from './FetchLimit';
import LeadRecycle     from './LeadRecycle';
import PermissionAllot from './PermissionAllot';
import GraphSales      from './GraphSales';
import HotLead         from './HotLead';
import LeadBalance     from './LeadBalance';

const configurationData = [
  {
    category: "Configuration",
    color: "#1f375b",
    items: [
      { id: "company",   title: "Company",  subtitle: "Details", icon: Building2 },
      { id: "broker",    title: "Broker",   subtitle: "List",    icon: Briefcase },
      { id: "template",  title: "Template", subtitle: "List",    icon: FileText  },
    ]
  },
  {
    category: "Leads",
    color: "#1a4f3a",
    items: [
      { id: "lead_resp",    title: "Lead",   subtitle: "Response",    icon: MessageSquare },
      { id: "lead_stat",    title: "Lead",   subtitle: "Status",      icon: Activity      },
      { id: "lead_src",     title: "Lead",   subtitle: "Source",      icon: Globe         },
      { id: "lead_up",      title: "Lead",   subtitle: "Upload",      icon: Upload        },
      { id: "lead_allot",   title: "Lead",   subtitle: "Allot",       icon: UserCheck     },
      { id: "dealer_allot", title: "Dealer", subtitle: "Allot",       icon: Users         },
      { id: "lead_limit",   title: "Lead",   subtitle: "Fetch Limit", icon: Download      },
      { id: "lead_recyc",   title: "Lead",   subtitle: "Recycle",     icon: RefreshCw     },
    ]
  },
  {
    category: "Employee",
    color: "#3b1f5b",
    items: [
      { id: "dept",  title: "Department",  subtitle: "List",       icon: LayoutGrid },
      { id: "prof",  title: "Profile",     subtitle: "List",       icon: User       },
      { id: "emp",   title: "Employee",    subtitle: "List",       icon: UsersRound },
      { id: "team",  title: "Team",        subtitle: "List",       icon: Users      },
      { id: "perm",  title: "Permissions", subtitle: "Allotment",  icon: ShieldCheck},
      { id: "graph", title: "Graph",       subtitle: "Sales",      icon: BarChart3  },
    ]
  }
];

const Configuration = () => {
  const [activeView, setActiveView] = useState('main');
  const goBack = () => setActiveView('main');

  const renderView = () => {
    switch (activeView) {
      case 'company':    return <CompanyDetails onBack={goBack} />;
      case 'broker':     return <BrokerList     onBack={goBack} />;
      case 'template':   return <TemplateList   onBack={goBack} />;
      case 'lead_resp':  return <LeadResponse   onBack={goBack} />;
      case 'lead_stat':  return <LeadStatus     onBack={goBack} />;
      case 'lead_src':   return <LeadSource     onBack={goBack} />;
      case 'lead_up':    return <LeadUpload     onBack={goBack} />;
      case 'lead_allot': return <LeadAllot      onBack={goBack} />;
      case 'dealer_allot':return <DealerAllot   onBack={goBack} />;
      case 'lead_limit': return <FetchLimit     onBack={goBack} />;
      case 'lead_recyc': return <LeadRecycle    onBack={goBack} />;
      case 'dept':       return <DepartmentList onBack={goBack} />;
      case 'prof':       return <ProfileList    onBack={goBack} />;
      case 'emp':        return <EmployeeList   onBack={goBack} />;
      case 'team':       return <TeamList       onBack={goBack} />;
      case 'perm':       return <PermissionAllot onBack={goBack} />;
      case 'graph':      return <GraphSales     onBack={goBack} />;
      case 'hot_lead':   return <HotLead        onBack={goBack} />;
      case 'lead_bal':   return <LeadBalance    onBack={goBack} />;
      default:           return null;
    }
  };

  return (
    <div className="h-full w-full bg-[#f4f6f9] p-6 overflow-y-auto">
      <Toaster position="top-right" />

      {/* Top Corner Action Tabs */}
      <div className="flex items-center gap-1 mb-8 bg-white p-1 rounded-md shadow-sm border border-gray-100 w-fit">
        <button
          onClick={() => setActiveView('hot_lead')}
          className={`px-5 py-2 text-sm font-medium rounded-sm transition-colors focus:outline-none ${
            activeView === 'hot_lead' 
              ? 'bg-red-500 text-white' 
              : 'bg-transparent hover:bg-gray-50 text-gray-600 hover:text-red-500'
          }`}
        >
          Hot Lead
        </button>
        <button
          onClick={() => setActiveView('lead_up')}
          className={`px-5 py-2 text-sm font-medium rounded-sm transition-colors focus:outline-none ${
            activeView === 'lead_up' 
              ? 'bg-[#1f375b] text-white' 
              : 'bg-transparent hover:bg-gray-50 text-gray-600 hover:text-[#1f375b]'
          }`}
        >
          Lead Upload
        </button>
        <button
          onClick={() => setActiveView('lead_bal')}
          className={`px-5 py-2 text-sm font-medium rounded-sm transition-colors focus:outline-none ${
            activeView === 'lead_bal' 
              ? 'bg-[#1f375b] text-white' 
              : 'bg-transparent hover:bg-gray-50 text-gray-600 hover:text-[#1f375b]'
          }`}
        >
          Lead Balance
        </button>
      </div>

      {activeView === 'main' ? (
        <div className="space-y-8 pb-12 animate-in fade-in duration-300">
          {configurationData.map((section, idx) => (
            <div key={idx} className="w-full">
              {/* Section Header */}
              <div className="bg-[#1f375b] text-white px-5 py-3 font-semibold text-sm rounded-t-md shadow-sm w-full flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-white opacity-70"></span>
                {section.category}
              </div>

              {/* Cards Grid */}
              <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {section.items.map((item, itemIdx) => (
                  <button
                    key={itemIdx}
                    onClick={() => {
                      const handled = ['company','broker','template','lead_resp','lead_stat','lead_src','lead_up','lead_allot','dealer_allot','lead_limit','lead_recyc','dept','prof','emp','team','perm','graph'];
                      if (handled.includes(item.id)) {
                        setActiveView(item.id);
                      } else {
                        toast(`${item.title} ${item.subtitle} module is coming soon!`, { icon: '✨' });
                      }
                    }}
                    className="relative flex flex-col p-5 bg-white border border-gray-200 rounded-lg hover:shadow-md hover:border-[#1f375b] hover:-translate-y-0.5 focus:outline-none transition-all duration-200 text-left shadow-sm min-h-[110px] overflow-hidden group"
                  >
                    {/* Icon circle */}
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-lg bg-[#1f375b]/10 flex items-center justify-center group-hover:bg-[#1f375b]/20 transition-colors">
                        <item.icon size={20} className="text-[#1f375b] group-hover:scale-110 transition-transform" />
                      </div>
                      <ChevronRight size={15} className="text-gray-300 group-hover:text-[#1f375b] group-hover:translate-x-0.5 transition-all" />
                    </div>

                    {/* Text */}
                    <div className="relative z-10">
                      <div className="text-[#1f375b] font-bold text-sm leading-tight">{item.title}</div>
                      <div className="text-gray-400 text-xs mt-0.5 font-medium">{item.subtitle}</div>
                    </div>

                    {/* Faint background icon */}
                    <div className="absolute right-3 bottom-3 text-gray-100 pointer-events-none opacity-60 z-0 group-hover:opacity-80 transition-opacity">
                      <item.icon size={44} strokeWidth={1} />
                    </div>

                    {/* Hover accent line */}
                    <div className="absolute bottom-0 left-0 h-0.5 w-0 bg-[#1f375b] group-hover:w-full transition-all duration-300 rounded-b-lg"></div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        renderView()
      )}
    </div>
  );
};

export default Configuration;



