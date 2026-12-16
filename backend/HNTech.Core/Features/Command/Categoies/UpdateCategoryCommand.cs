using HNTech.Core.DTOs.Category;
using HNTech.Core.Services.Interfaces;
using MediatR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Command.Categoies
{
    public record UpdateCategoryCommand(int Id, UpdateCategoryDto Request) : IRequest<CategoryDto?>;

    public class UpdateCategoryHandler : IRequestHandler<UpdateCategoryCommand, CategoryDto?>
    {
        private readonly ICategoryService _categoryService;

        public UpdateCategoryHandler(ICategoryService categoryService)
        {
            _categoryService = categoryService;
        }

        public async Task<CategoryDto?> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
        {
            return await _categoryService.UpdateAsync(request.Id, request.Request);
        }
    }
}
