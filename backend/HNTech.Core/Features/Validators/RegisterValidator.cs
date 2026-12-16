using FluentValidation;
using HNTech.Core.Features.Command.Auth;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace HNTech.Core.Features.Validators
{
    public class RegisterValidator : AbstractValidator<RegisterCommand>
    {
        public RegisterValidator() 
        {
            RuleFor(x => x.Request.Username)
                        .NotEmpty().WithMessage("Tên đăng nhập không được để trống")
                        .MinimumLength(3).WithMessage("Tên đăng nhập phải có ít nhất 3 ký tự");

            RuleFor(x => x.Request.Password)
                .NotEmpty().WithMessage("Mật khẩu không được để trống")
                .MinimumLength(6).WithMessage("Mật khẩu phải có ít nhất 6 ký tự");

            RuleFor(x => x.Request.ConfirmPassword)
                .NotEmpty().WithMessage("Vui lòng xác nhận mật khẩu")
                .Equal(x => x.Request.Password).WithMessage("Mật khẩu xác nhận không khớp");
        }
    }
}
