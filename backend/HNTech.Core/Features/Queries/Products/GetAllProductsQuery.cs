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
    public record GetAllProductsQuery(
            string? Keyword = null,
            int? CategoryId = null,
            bool? IsFeatured = null,
            bool? IsActive = null) : IRequest<List<ProductDto>>;

    public class GetAllProductsQueryHandler : IRequestHandler<GetAllProductsQuery, List<ProductDto>>
    {
        private readonly IProductService _productService;

        public GetAllProductsQueryHandler(IProductService productService)
        {
            _productService = productService;
        }

        public async Task<List<ProductDto>> Handle(GetAllProductsQuery request, CancellationToken cancellationToken)
        {
            return await _productService.GetAllAsync(
                request.Keyword,
                request.CategoryId,
                request.IsFeatured,
                request.IsActive,
                cancellationToken);
        }
    }
}
