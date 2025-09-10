package com.harshbargude.jobportal.service.serviceImpl;

import com.harshbargude.jobportal.dto.AuthDtos.RegisterRequest;
import com.harshbargude.jobportal.dto.AuthDtos.AuthResponse;
import com.harshbargude.jobportal.dto.AuthDtos.LoginRequest;
import com.harshbargude.jobportal.entity.Employer;
import com.harshbargude.jobportal.entity.User;
import com.harshbargude.jobportal.repository.EmployerRepo;
import com.harshbargude.jobportal.repository.UserRepo;
import com.harshbargude.jobportal.security.JwtService;
import com.harshbargude.jobportal.repository.RoleRepo;
import com.harshbargude.jobportal.entity.Role;
import com.harshbargude.jobportal.repository.SeekerProfileRepo;
import com.harshbargude.jobportal.entity.SeekerProfile;
import com.harshbargude.jobportal.service.AuthService;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserRepo userRepo;
    private final EmployerRepo employerRepo;
    private final RoleRepo roleRepo;
    private final SeekerProfileRepo seekerProfileRepo;
    private final PasswordEncoder passwordEncoder;

    @Autowired
    public AuthServiceImpl(UserRepo userRepo, EmployerRepo employerRepo, RoleRepo roleRepo,
            SeekerProfileRepo theSeekerProfileRepo, JwtService jwtService,
            AuthenticationManager authenticationManager, PasswordEncoder thePasswordEncoder) {
        this.userRepo = userRepo;
        this.employerRepo = employerRepo;
        this.roleRepo = roleRepo;
        this.seekerProfileRepo = theSeekerProfileRepo;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
        this.passwordEncoder = thePasswordEncoder;
    }

    @Override
    @Transactional
    public User register(RegisterRequest request) {
        // basic checks
        if (userRepo.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already in use");
        }
        if (userRepo.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already in use");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        // NOTE: plain-text password used here for simplicity. Replace with encoder.
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        // Resolve requested role names to Role entities (flexible matching)
        Set<Role> resolvedRoles = new HashSet<>();
        if (request.getRoles() != null && !request.getRoles().isEmpty()) {
            for (String rname : request.getRoles()) {
                Optional<Role> rOpt = roleRepo.findByRoleName(rname);
                if (rOpt.isEmpty())
                    rOpt = roleRepo.findByRoleName(rname.toUpperCase());
                if (rOpt.isEmpty())
                    rOpt = roleRepo.findByRoleName("ROLE_" + rname.toUpperCase());
                rOpt.ifPresent(resolvedRoles::add);
            }
            if (!resolvedRoles.isEmpty()) {
                user.setRoles(resolvedRoles);
            }
        }

        // persist user first so related entities can reference a non-null user id
        user = userRepo.save(user);

        // Decide whether to create SeekerProfile or Employer based on resolved roles
        boolean isSeeker = resolvedRoles.stream().anyMatch(r -> r.getRoleName().toUpperCase().contains("SEEKER"));
        boolean isEmployer = resolvedRoles.stream().anyMatch(r -> r.getRoleName().toUpperCase().contains("EMPLOYER"));

        if (isSeeker) {
            SeekerProfile newJobSeeker = new SeekerProfile();
            newJobSeeker.setFullName(request.getUsername());
            newJobSeeker.setHeadline("New Job Seeker");
            newJobSeeker.setResumeUrl("http://example.com/resume.pdf");
            newJobSeeker.setUser(user);
            newJobSeeker = seekerProfileRepo.save(newJobSeeker);
            user.setSeekerProfile(newJobSeeker);
            user = userRepo.save(user);
        } else if (isEmployer) {
            Employer employer = new Employer();
            employer.setName(request.getCompanyName() != null ? request.getCompanyName() : request.getUsername());
            employer.setDescription("description");
            employer.setWebsite("http://example.com");
            employer.setLogo_url("http://example.com/logo.png");
            employer.setEmployer(user);
            employer = employerRepo.save(employer);
            user.setEmployer(employer);
            user = userRepo.save(user);
        }

        return user;
    }

    // @Override
    // public AuthResponse login(LoginRequest request) {

    // var userOpt = userRepo.findByUsername(request.getUsername());
    // if (userOpt.isEmpty())
    // throw new IllegalArgumentException("Invalid credentials");
    // User user = userOpt.get();
    // if (!passwordEncoder.matches(request.getPassword(), user.getPassword()))
    // throw new IllegalArgumentException("Invalid credentials");

    // // Check requested role (if supplied) is in user's assigned roles
    // if (request.getRole() != null && !request.getRole().isBlank()) {
    // boolean has = user.getRoles() != null && user.getRoles().stream()
    // .anyMatch(r -> r.getRoleName().equalsIgnoreCase(request.getRole()));
    // if (!has)
    // throw new IllegalArgumentException("User does not have selected role");
    // }

    // authenticationManager.authenticate(
    // new UsernamePasswordAuthenticationToken(request.getUsername(),
    // request.getPassword())

    // );
    // java.util.Map<String, Object> claims = new java.util.HashMap<>();
    // if (user.getRoles() != null) {
    // claims.put("roles",
    // user.getRoles().stream().map(Role::getRoleName).toList());
    // }
    // String jwt = jwtService.generateToken(request.getUsername(), claims);

    // return new AuthResponse(jwt);
    // }

    @Override
    public AuthResponse login(LoginRequest request) {
        try {
            // Step 1: Delegate Authentication to Spring's AuthenticationManager
            // This single line handles username lookup, password matching, and throws
            // exceptions for failures.
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getUsername(),
                            request.getPassword()));

            // Step 2: If authentication is successful, set the Authentication object in the
            // SecurityContext
            SecurityContextHolder.getContext().setAuthentication(authentication);

            // Step 3: Retrieve the authenticated user details to build the JWT
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            User user = userRepo.findByUsername(userDetails.getUsername())
                    .orElseThrow(() -> new IllegalStateException(
                            "User not found after successful authentication. Data inconsistency issue."));

            // Step 4 (Optional but Recommended): Role check after successful
            // authentication.
            // This is cleaner than your previous implementation.
            if (request.getRole() != null && !request.getRole().isBlank()) {
                boolean hasRole = user.getRoles().stream()
                        .anyMatch(r -> r.getRoleName().equalsIgnoreCase(request.getRole()) ||
                                r.getRoleName().equalsIgnoreCase("ROLE_" + request.getRole()));
                if (!hasRole) {
                    // Throw an exception that indicates the user is valid, but doesn't have the
                    // required role for this login context.
                    throw new BadCredentialsException(
                            "User authenticated successfully, but does not have the selected role: "
                                    + request.getRole());
                }
            }

            // Step 5: Generate the JWT with roles included as claims
            Map<String, Object> extraClaims = new HashMap<>();
            List<String> roles = user.getRoles().stream()
                    .map(Role::getRoleName)
                    .collect(Collectors.toList());
            extraClaims.put("roles", roles);

            String jwt = jwtService.generateToken(userDetails.getUsername(), extraClaims);

            return new AuthResponse(jwt);

        } catch (AuthenticationException e) {
            // This will catch BadCredentialsException, DisabledException, etc.
            // It provides a clear, standard way to handle failed login attempts.
            throw new BadCredentialsException("Invalid username or password");
        }

    }
}
