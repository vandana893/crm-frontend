const fs = require('fs');
const path = require('path');
function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/localStorage\.getItem\('user'\)/g, "sessionStorage.getItem('user')");
  content = content.replace(/localStorage\.getItem\('token'\)/g, "sessionStorage.getItem('token')");
  content = content.replace(/localStorage\.setItem\('user'/g, "sessionStorage.setItem('user'");
  content = content.replace(/localStorage\.setItem\('token'/g, "sessionStorage.setItem('token'");
  content = content.replace(/localStorage\.removeItem\('user'\)/g, "sessionStorage.removeItem('user')");
  content = content.replace(/localStorage\.removeItem\('token'\)/g, "sessionStorage.removeItem('token')");
  fs.writeFileSync(filePath, content);
}

const files = [
  'src/pages/Login/Login.jsx',
  'src/pages/NoticeBoard/NoticeBoard.jsx',
  'src/pages/Leads/Leads.jsx',
  'src/pages/InternalMailing/Compose.jsx',
  'src/pages/Dashboard/Dashboard.jsx',
  'src/Component/Layout/Navbar.jsx',
  'src/Component/Layout/Sidebar.jsx',
  'src/Component/Layout/DashboardLayout.jsx',
  'src/App.jsx',
  'src/api.js'
];

files.forEach(f => replaceInFile(path.join('c:/Users/user/OneDrive/Desktop/CRM/crm-frontend/CRM-vandana/crm-dashboard', f)));
console.log('Replaced localStorage with sessionStorage for auth!');
