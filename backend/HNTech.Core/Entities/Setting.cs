using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    public  class Setting
    {
        public int Id { get; set; } 
        public string Key { get; set; } = string.Empty; // VD: "SiteName", "BannerUrl", "LogoUrl", "Hotline"
        public string Value { get; set; } = string.Empty; 
    }
}
