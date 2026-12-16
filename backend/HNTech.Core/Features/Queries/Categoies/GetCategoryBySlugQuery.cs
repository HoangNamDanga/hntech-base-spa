using HNTech.Core.DTOs.Category;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Queries.Categoies
{
    public record GetCategoryBySlugQuery(string Slug) : IRequest<CategoryDto?>;

    public class GetCategoryBySlugHandler : IRequestHandler<GetCategoryBySlugQuery, CategoryDto?>
    {
        private readonly ICategoryService _categoryService;

        public GetCategoryBySlugHandler(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        public async Task<CategoryDto?> Handle(GetCategoryBySlugQuery request, CancellationToken cancellationToken)
        {
            return await _categoryService.GetBySlugAsync(request.Slug);
        }
    }
}
