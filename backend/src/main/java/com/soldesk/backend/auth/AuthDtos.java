package com.soldesk.backend.auth;

import com.soldesk.backend.member.Member;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 로그인/회원가입 요청·응답 형식 모음 */
public final class AuthDtos {

    private AuthDtos() {
    }

    public record SignupRequest(
            @NotBlank(message = "아이디를 입력해 주세요.")
            @Size(min = 4, max = 20, message = "아이디는 4~20자로 입력해 주세요.")
            String username,

            @NotBlank(message = "비밀번호를 입력해 주세요.")
            @Size(min = 4, max = 50, message = "비밀번호는 4~50자로 입력해 주세요.")
            String password,

            @NotBlank(message = "닉네임을 입력해 주세요.")
            @Size(max = 20, message = "닉네임은 20자 이하로 입력해 주세요.")
            String nickname
    ) {
    }

    public record LoginRequest(
            @NotBlank(message = "아이디를 입력해 주세요.")
            String username,

            @NotBlank(message = "비밀번호를 입력해 주세요.")
            String password
    ) {
    }

    /** 현재 로그인 상태. 로그인하지 않았으면 authenticated=false */
    public record MeResponse(
            boolean authenticated,
            String username,
            String nickname
    ) {
        public static MeResponse of(Member member) {
            return new MeResponse(true, member.getUsername(), member.getNickname());
        }

        public static MeResponse anonymous() {
            return new MeResponse(false, null, null);
        }
    }
}
