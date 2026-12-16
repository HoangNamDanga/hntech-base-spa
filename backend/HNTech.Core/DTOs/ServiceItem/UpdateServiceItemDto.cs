using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.DTOs.ServiceItem
{
    public class UpdateServiceItemDto : CreateServiceItemDto
    {
        public int Id { get; set; }
    }
}
