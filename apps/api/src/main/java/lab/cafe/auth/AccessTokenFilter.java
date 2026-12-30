package lab.cafe.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.WebUtils;

/**
 * 쿠키의 토큰이 누구 것인지 찾아 Spring Security에 알려 줍니다. 못 찾아도 통과시킵니다.
 * 막을지 말지는 SecurityConfig의 표가 정합니다.
 */
public class AccessTokenFilter extends OncePerRequestFilter {

    private final AuthService auth;

    public AccessTokenFilter(AuthService auth) {
        this.auth = auth;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Cookie cookie = WebUtils.getCookie(request, TokenCookies.ACCESS);
        User user = cookie == null ? null : auth.findByAccessToken(cookie.getValue());
        if (user != null) {
            var roles = List.of(new SimpleGrantedAuthority("ROLE_" + user.role().name()));
            var context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(user, null, roles));
            SecurityContextHolder.setContext(context);
        }
        chain.doFilter(request, response);
    }
}
