using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Entities
{
    //// Dùng cho trang Giới thiệu, Tầm nhìn, Sứ mệnh
    public class Page : BaseSeoEntity
    {
        public string Body { get; set; } = string.Empty;
    }
}
