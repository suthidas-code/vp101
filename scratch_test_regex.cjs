const data = {
  "Code": "VP-0001",
  "Name": "Find Number Look The Same",
  "SetName": 67,
  "SkillGroups": "Visual Scan,Spatial Relationships",
  "Difficulty": "EASY",
  "Details": "มองหา \"ตัวเลขที่กำหนด\" ตามโจทย์ แล้ววงกลมรอบให้ครบตามจำนวนที่กำหนด *ทักษะเสริม Spatial Relationships",
  "DateAdded": "2026-05-18T11:51:44.030Z",
  "CoverImage1": "https://drive.google.com/file/d/13fKayx0TGO0OozOEKZdL1ZRVR4QOBVp1/view?usp=drivesdk",
  "CoverImage2": "",
  "AnswerImage1": "https://drive.google.com/file/d/10lJvOZ-HPVFnguM4wlR2EACcjpO4Xl5A/view?usp=drivesdk",
  "AnswerImage2": "",
  "DownloadFile1": "https://drive.google.com/file/d/1TWp5uwGQA2bUhRDLxdoLFm1dolrSAzqY/view?usp=drivesdk",
  "DownloadFile2": "",
  "FolderID": "1bM0NuJ0m9Abz2qIRKURZlDBUkoMdEotF"
};

const getDirectImageUrl = (url) => {
  if (!url) return '';
  const match = url.match(/\/d\/(.*?)\//);
  if (match && match[1]) {
    return `https://lh3.googleusercontent.com/d/${match[1]}=s1000`;
  }
  return url;
};

console.log('CoverImage1 direct:', getDirectImageUrl(data.CoverImage1));
console.log('AnswerImage1 direct:', getDirectImageUrl(data.AnswerImage1));
