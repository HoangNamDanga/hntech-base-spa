using FluentValidation;
using HNTech.Core.Features.Command.Login;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Validators
{
    public class LoginValidator : AbstractValidator<LoginCommand>
    {
        public LoginValidator()
        {
            RuleFor(x => x.Request.Username)
                .NotEmpty().WithMessage("Username không được để trống")
                .MinimumLength(3).WithMessage("Username quá ngắn");

            RuleFor(x => x.Request.Password)
                .NotEmpty().WithMessage("Password không được để trống")
                .MinimumLength(6).WithMessage("Password phải có ít nhất 6 ký tự");
        }
    }
}
