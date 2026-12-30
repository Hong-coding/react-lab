package lab.cafe.config;

import jakarta.servlet.DispatcherType;
import java.util.List;
import lab.cafe.auth.AccessTokenFilter;
import lab.cafe.auth.AuthService;
import lab.cafe.common.ApiErrorCode;
import lab.cafe.common.AppException;
import lab.cafe.common.ErrorWriter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;

/**
 * 누가 어디에 들어갈 수 있는지를 표 하나로 모읍니다. 화면에서 버튼을 숨기는 것은 편의일 뿐이고,
 * 진짜 문은 여기입니다. 401은 "누구인지 모름", 403은 "누구인지는 알지만 권한 없음"입니다.
 */
@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain api(HttpSecurity http, AuthService auth, ErrorWriter errors, LabProperties properties)
            throws Exception {
        return http
                .authorizeHttpRequests(rules -> rules
                        // SSE처럼 나중에 이어 쓰는 응답은 처음 들어올 때 이미 검사했습니다.
                        .dispatcherTypeMatchers(DispatcherType.ASYNC, DispatcherType.ERROR).permitAll()
                        .requestMatchers("/api/auth/**", "/api/lab/**", "/api/health").permitAll()
                        .requestMatchers("/api/products/*/like").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/categories", "/api/products/**", "/api/uploads/**")
                        .permitAll()
                        .requestMatchers("/api/products/**", "/api/uploads/**", "/api/dashboard/**").hasRole("ADMIN")
                        // 위에 적지 않은 API는 모두 로그인이 필요합니다. 새 API를 만들고 깜빡해도 열려 있지 않습니다.
                        .requestMatchers("/api/**").authenticated()
                        // 나머지는 빌드한 화면 파일과 개발 모드의 API 명세입니다.
                        .anyRequest().permitAll())
                .addFilterBefore(new AccessTokenFilter(auth), AuthorizationFilter.class)
                .exceptionHandling(handling -> handling
                        .authenticationEntryPoint((request, response, e) -> errors.write(response,
                                AppException.unauthenticated("로그인이 필요합니다.")))
                        .accessDeniedHandler((request, response, e) -> errors.write(response, new AppException(
                                HttpStatus.FORBIDDEN, ApiErrorCode.FORBIDDEN, "이 작업을 할 권한이 없습니다."))))
                // 로그인 상태는 우리 sessions 테이블에 있으므로 서버 메모리의 HttpSession은 쓰지 않습니다.
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .cors(c -> c.configurationSource(corsFor(properties)))
                // 끄기만 하면 위험합니다. SameSite 쿠키와 RequestGuardFilter의 Origin 확인이 대신합니다.
                .csrf(AbstractHttpConfigurer::disable)
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .build();
    }

    /** 일부러 느린 해시입니다. DB가 유출돼도 비밀번호를 되짚는 데 오래 걸립니다. */
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /** 허용한 주소에만 CORS 헤더를 붙입니다. `*`는 쿠키와 함께 쓸 수도 없고 써서도 안 됩니다. */
    private static CorsConfigurationSource corsFor(LabProperties properties) {
        CorsConfiguration allowed = new CorsConfiguration();
        allowed.setAllowedOrigins(properties.webOrigins());
        allowed.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE"));
        allowed.setAllowedHeaders(List.of("Content-Type", "X-Lab-Delay", "X-Lab-Fail-Rate"));
        allowed.setAllowCredentials(true);
        return request -> properties.webOrigins().contains(request.getHeader("Origin")) ? allowed : null;
    }
}
