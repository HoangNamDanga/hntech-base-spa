using HNTech.Core.DTOs.Products;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.Products
{
    public record GetProductBySlugQuery(string Slug) : IRequest<ProductDto?>;

    public class GetProductBySlugQueryHandler : IRequestHandler<GetProductBySlugQuery, ProductDto?>
    {
        private readonly IProductService _productService;

        public GetProductBySlugQueryHandler(IProductService productService)
        {
            _productService = productService;
        }

        public async Task<ProductDto?> Handle(GetProductBySlugQuery request, CancellationToken cancellationToken)
        {
            return await _productService.GetBySlugAsync(request.Slug, cancellationToken);
        }
    }
}
